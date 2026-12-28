package com.quicklog.subscription;

import com.quicklog.common.NotFoundException;
import com.quicklog.subscription.dto.CreateSubscriptionRequest;
import com.quicklog.subscription.dto.SubscriptionResponse;
import com.quicklog.subscription.dto.ToggleSubscriptionRequest;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SubscriptionService {

    private final SubscriptionRepository repository;

    public SubscriptionService(SubscriptionRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<SubscriptionResponse> list() {
        return repository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(SubscriptionResponse::from)
                .toList();
    }

    @Transactional
    public SubscriptionResponse create(CreateSubscriptionRequest request) {
        Subscription subscription = new Subscription();
        subscription.setName(request.name().trim());
        subscription.setAmount(request.amount());
        subscription.setActive(true);
        return SubscriptionResponse.from(repository.save(subscription));
    }

    @Transactional
    public SubscriptionResponse toggle(ToggleSubscriptionRequest request) {
        Subscription subscription = repository.findById(request.id())
                .orElseThrow(() -> new NotFoundException("Subscription not found"));
        subscription.setActive(request.active());
        return SubscriptionResponse.from(repository.save(subscription));
    }

    @Transactional
    public void delete(UUID id) {
        if (!repository.existsById(id)) {
            throw new NotFoundException("Subscription not found");
        }
        repository.deleteById(id);
    }
}
