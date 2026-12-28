package com.quicklog.expense.dto;

public record DuplicateResponse(boolean duplicate, DuplicateMatch match) {
}
