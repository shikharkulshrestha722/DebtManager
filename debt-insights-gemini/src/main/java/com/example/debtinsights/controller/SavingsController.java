package com.example.debtinsights.controller;

import com.example.debtinsights.model.SavingsGoal;
import com.example.debtinsights.repository.SavingsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/savings")
@CrossOrigin(origins = "http://localhost:8081")
public class SavingsController {
    @Autowired
    private SavingsRepository savingsRepository;

    @GetMapping
    public List<SavingsGoal> getAllGoals() {
        return savingsRepository.findAll();
    }

    @PostMapping("/add")
    public SavingsGoal addGoal(@RequestBody SavingsGoal goal) {
        return savingsRepository.save(goal);
    }
}
