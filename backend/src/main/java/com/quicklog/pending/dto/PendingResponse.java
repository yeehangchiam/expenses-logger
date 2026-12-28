package com.quicklog.pending.dto;

import com.quicklog.pending.PendingItem;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record PendingResponse(
        UUID id,
        BigDecimal amount,
        String source,
        String rawText,
        OffsetDateTime occurredAt,
        OffsetDateTime createdAt) {

    public static PendingResponse from(PendingItem item) {
        return new PendingResponse(
                item.getId(),
                item.getAmount(),
                item.getSource(),
                item.getRawText(),
                item.getOccurredAt(),
                item.getCreatedAt());
    }
}
