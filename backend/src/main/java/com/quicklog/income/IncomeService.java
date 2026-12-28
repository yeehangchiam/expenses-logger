package com.quicklog.income;

import com.quicklog.common.NotFoundException;
import com.quicklog.income.dto.CreateIncomeRequest;
import com.quicklog.income.dto.IncomeResponse;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IncomeService {

    private final IncomeRepository repository;

    public IncomeService(IncomeRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<IncomeResponse> list() {
        return repository.findAllByOrderByOccurredOnDescCreatedAtDesc()
                .stream()
                .map(IncomeResponse::from)
                .toList();
    }

    @Transactional
    public IncomeResponse create(CreateIncomeRequest request) {
        Income income = new Income();
        income.setTitle(request.title().trim());
        income.setAmount(request.amount());
        income.setSource(request.source().trim());
        income.setOccurredOn(request.occurredOn());
        return IncomeResponse.from(repository.save(income));
    }

    @Transactional
    public void delete(UUID id) {
        if (!repository.existsById(id)) {
            throw new NotFoundException("Income not found");
        }
        repository.deleteById(id);
    }
}
