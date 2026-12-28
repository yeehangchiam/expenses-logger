package com.quicklog.income;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IncomeRepository extends JpaRepository<Income, UUID> {

    List<Income> findAllByOrderByOccurredOnDescCreatedAtDesc();
}
