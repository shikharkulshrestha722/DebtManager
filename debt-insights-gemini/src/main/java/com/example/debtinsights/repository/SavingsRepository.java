package com.example.debtinsights.repository;

import com.example.debtinsights.model.SavingsGoal;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SavingsRepository extends JpaRepository<SavingsGoal, Long> {
    List<SavingsGoal> findByUserEmail(String userEmail);
}
