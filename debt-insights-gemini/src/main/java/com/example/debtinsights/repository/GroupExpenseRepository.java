package com.example.debtinsights.repository;

import com.example.debtinsights.model.GroupExpense;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GroupExpenseRepository extends JpaRepository<GroupExpense, Long> {
    List<GroupExpense> findByGroupId(Long groupId);
}
