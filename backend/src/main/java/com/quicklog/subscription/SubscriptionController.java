package com.quicklog.subscription;

import com.quicklog.common.DeleteRequest;
import com.quicklog.subscription.dto.CreateSubscriptionRequest;
import com.quicklog.subscription.dto.SubscriptionResponse;
import com.quicklog.subscription.dto.ToggleSubscriptionRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    private final SubscriptionService service;

    public SubscriptionController(SubscriptionService service) {
        this.service = service;
    }

    @GetMapping
    public List<SubscriptionResponse> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SubscriptionResponse create(@Valid @RequestBody CreateSubscriptionRequest request) {
        return service.create(request);
    }

    @PostMapping("/toggle")
    public SubscriptionResponse toggle(@Valid @RequestBody ToggleSubscriptionRequest request) {
        return service.toggle(request);
    }

    @PostMapping("/delete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Valid @RequestBody DeleteRequest request) {
        service.delete(request.id());
    }
}
