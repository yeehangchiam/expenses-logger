package com.quicklog.pending;

import com.quicklog.common.NotFoundException;
import com.quicklog.pending.dto.CreatePendingRequest;
import com.quicklog.pending.dto.PendingResponse;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PendingService {

    private final PendingItemRepository repository;

    public PendingService(PendingItemRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<PendingResponse> list() {
        return repository.findAllByOrderByOccurredAtDescCreatedAtDesc()
                .stream()
                .map(PendingResponse::from)
                .toList();
    }

    @Transactional
    public PendingResponse create(CreatePendingRequest request) {
        PendingItem item = new PendingItem();
        item.setAmount(request.amount());
        item.setSource(request.source());
        item.setRawText(request.rawText());
        item.setOccurredAt(request.occurredAt());
        return PendingResponse.from(repository.save(item));
    }

    @Transactional
    public void delete(UUID id) {
        if (!repository.existsById(id)) {
            throw new NotFoundException("Pending item not found");
        }
        repository.deleteById(id);
    }
}
