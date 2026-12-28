package com.quicklog.common;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record DeleteRequest(@NotNull UUID id) {
}
