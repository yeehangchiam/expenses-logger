package com.quicklog.expense;

import com.quicklog.common.NotFoundException;
import com.quicklog.expense.dto.CreateExpenseRequest;
import com.quicklog.expense.dto.DuplicateMatch;
import com.quicklog.expense.dto.DuplicateResponse;
import com.quicklog.expense.dto.ExpenseResponse;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ExpenseService {

    private static final int MAX_LIMIT = 500;

    private final ExpenseRepository repository;

    public ExpenseService(ExpenseRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponse> list(int limit) {
        int safeLimit = Math.max(1, Math.min(limit, MAX_LIMIT));
        return repository.findAllByOrderByOccurredAtDesc(PageRequest.of(0, safeLimit))
                .stream()
                .map(ExpenseResponse::from)
                .toList();
    }

    @Transactional
    public ExpenseResponse create(CreateExpenseRequest request) {
        Expense expense = new Expense();
        expense.setAmount(request.amount());
        expense.setSource(request.source().trim());
        expense.setCategory(request.category().trim());
        expense.setRawText(request.rawText());
        expense.setOccurredAt(request.occurredAt());
        return ExpenseResponse.from(repository.save(expense));
    }

    @Transactional(readOnly = true)
    public DuplicateResponse duplicate(BigDecimal amount, int withinMinutes) {
        int minutes = Math.max(1, Math.min(withinMinutes, 24 * 60));
        OffsetDateTime since = OffsetDateTime.now().minusMinutes(minutes);
        return repository
                .findFirstByAmountAndOccurredAtGreaterThanEqualOrderByOccurredAtDesc(amount, since)
                .map(expense -> new DuplicateResponse(
                        true,
                        new DuplicateMatch(
                                expense.getId(),
                                expense.getSource(),
                                expense.getCategory(),
                                expense.getOccurredAt())))
                .orElseGet(() -> new DuplicateResponse(false, null));
    }

    @Transactional
    public void delete(UUID id) {
        if (!repository.existsById(id)) {
            throw new NotFoundException("Expense not found");
        }
        repository.deleteById(id);
    }

    @Transactional
    public void clear() {
        repository.deleteAllInBatch();
    }
}
