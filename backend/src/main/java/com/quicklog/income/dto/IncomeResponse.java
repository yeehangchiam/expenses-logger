package com.quicklog.income.dto;

import com.quicklog.income.Income;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record IncomeResponse(
        UUID id,
        String title,
        BigDecimal amount,
        String source,
        LocalDate occurredOn,
        OffsetDateTime createdAt) {

    public static IncomeResponse from(Income income) {
        return new IncomeResponse(
                income.getId(),
                income.getTitle(),
                income.getAmount(),
                income.getSource(),
                income.getOccurredOn(),
                income.getCreatedAt());
    }
}
