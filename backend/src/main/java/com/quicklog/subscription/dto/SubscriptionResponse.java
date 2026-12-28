package com.quicklog.subscription.dto;

import com.quicklog.subscription.Subscription;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record SubscriptionResponse(
        UUID id,
        String name,
        BigDecimal amount,
        boolean active,
        OffsetDateTime createdAt) {

    public static SubscriptionResponse from(Subscription subscription) {
        return new SubscriptionResponse(
                subscription.getId(),
                subscription.getName(),
                subscription.getAmount(),
                subscription.isActive(),
                subscription.getCreatedAt());
    }
}
