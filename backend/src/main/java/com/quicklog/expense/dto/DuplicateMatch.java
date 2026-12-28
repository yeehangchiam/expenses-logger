package com.quicklog.expense.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record DuplicateMatch(
        UUID id,
        String source,
        String category,
        OffsetDateTime occurredAt) {
}
