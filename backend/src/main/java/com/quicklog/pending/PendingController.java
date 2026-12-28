package com.quicklog.pending;

import com.quicklog.common.DeleteRequest;
import com.quicklog.pending.dto.CreatePendingRequest;
import com.quicklog.pending.dto.PendingResponse;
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
@RequestMapping("/api/pending")
public class PendingController {

    private final PendingService service;

    public PendingController(PendingService service) {
        this.service = service;
    }

    @GetMapping
    public List<PendingResponse> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PendingResponse create(@Valid @RequestBody CreatePendingRequest request) {
        return service.create(request);
    }

    @PostMapping("/delete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Valid @RequestBody DeleteRequest request) {
        service.delete(request.id());
    }
}
