package com.quicklog.expense.dto;

import com.quicklog.expense.Expense;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ExpenseResponse(
        UUID id,
        BigDecimal amount,
        String currency,
        String source,
        String category,
        String rawText,
        String status,
        OffsetDateTime occurredAt,
        OffsetDateTime createdAt) {

    public static ExpenseResponse from(Expense expense) {
        return new ExpenseResponse(
                expense.getId(),
                expense.getAmount(),
                expense.getCurrency(),
                expense.getSource(),
                expense.getCategory(),
                expense.getRawText(),
                expense.getStatus(),
                expense.getOccurredAt(),
                expense.getCreatedAt());
    }
}
