package com.quicklog.pending.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record CreatePendingRequest(
        @NotNull @DecimalMin("0.00") BigDecimal amount,
        String source,
        String rawText,
        OffsetDateTime occurredAt) {
}
