package com.quicklog.pending;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PendingItemRepository extends JpaRepository<PendingItem, UUID> {

    List<PendingItem> findAllByOrderByOccurredAtDescCreatedAtDesc();
}
