package com.quicklog.subscription.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record ToggleSubscriptionRequest(@NotNull UUID id, @NotNull Boolean active) {
}
