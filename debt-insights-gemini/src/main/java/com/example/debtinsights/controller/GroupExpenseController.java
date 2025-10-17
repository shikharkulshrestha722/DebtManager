package com.example.debtinsights.controller;

import com.example.debtinsights.model.*;
import com.example.debtinsights.repository.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import java.util.*;

@CrossOrigin(origins = "http://localhost:8081")
@RestController
@RequestMapping("/api/groups")
public class GroupExpenseController {

    @Autowired
    private GroupExpenseRepository expenseRepo;

    @Autowired
    private ExpenseSplitRepository splitRepo;

    @Autowired
    private GroupRepository groupRepo;

    @Autowired
    private UserRepository userRepo;

    @PostMapping("/{groupId}/add-expense")
    public Map<String, Object> addExpense(
            @PathVariable Long groupId,
            @RequestBody Map<String, Object> body
    ) {
        String description = (String) body.get("description");
        Double totalAmount = Double.valueOf(body.get("totalAmount").toString());
        String paidByEmail = (String) body.get("paidBy");

        var group = groupRepo.findById(groupId).orElseThrow();
        var payer = userRepo.findByEmail(paidByEmail).orElseThrow();

        GroupExpense expense = new GroupExpense();
        expense.setGroup(group);
        expense.setDescription(description);
        expense.setTotalAmount(totalAmount);
        expense.setPaidBy(payer);
        expense = expenseRepo.save(expense);

        // Split equally among all group members
        var members = group.getMembers();
        double splitAmount = totalAmount / members.size();

        for (User member : members) {
            ExpenseSplit split = new ExpenseSplit();
            split.setExpense(expense);
            split.setUser(member);
            split.setAmountOwed(member.getId().equals(payer.getId()) ? 0 : splitAmount);
            splitRepo.save(split);
        }

        return Map.of("message", "Expense added and split successfully");
    }

    @GetMapping("/{groupId}/expenses")
    public List<GroupExpense> getGroupExpenses(@PathVariable Long groupId) {
        return expenseRepo.findByGroupId(groupId);
    }
}
