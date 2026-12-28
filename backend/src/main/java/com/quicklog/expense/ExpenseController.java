package com.quicklog.expense;

import com.quicklog.common.DeleteRequest;
import com.quicklog.expense.dto.CreateExpenseRequest;
import com.quicklog.expense.dto.DuplicateResponse;
import com.quicklog.expense.dto.ExpenseResponse;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    private final ExpenseService service;

    public ExpenseController(ExpenseService service) {
        this.service = service;
    }

    @GetMapping
    public List<ExpenseResponse> list(@RequestParam(defaultValue = "100") int limit) {
        return service.list(limit);
    }

    @GetMapping("/duplicate")
    public DuplicateResponse duplicate(
            @RequestParam BigDecimal amount,
            @RequestParam(defaultValue = "10") int withinMinutes) {
        return service.duplicate(amount, withinMinutes);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExpenseResponse create(@Valid @RequestBody CreateExpenseRequest request) {
        return service.create(request);
    }

    @PostMapping("/delete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Valid @RequestBody DeleteRequest request) {
        service.delete(request.id());
    }

    @PostMapping("/clear")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clear() {
        service.clear();
    }
}
