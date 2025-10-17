package com.example.debtinsights.model;

import jakarta.persistence.*;

@Entity
@Table(name = "savings_goals")
public class SavingsGoal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private Double targetAmount;
    private Double currentAmount;
    private String deadline;
    private String userEmail;

    public SavingsGoal() {}

    public SavingsGoal(String title, Double targetAmount, Double currentAmount, String deadline, String userEmail) {
        this.title = title;
        this.targetAmount = targetAmount;
        this.currentAmount = currentAmount;
        this.deadline = deadline;
        this.userEmail = userEmail;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public Double getTargetAmount() { return targetAmount; }
    public Double getCurrentAmount() { return currentAmount; }
    public String getDeadline() { return deadline; }
    public String getUserEmail() { return userEmail; }

    public void setTitle(String title) { this.title = title; }
    public void setTargetAmount(Double targetAmount) { this.targetAmount = targetAmount; }
    public void setCurrentAmount(Double currentAmount) { this.currentAmount = currentAmount; }
    public void setDeadline(String deadline) { this.deadline = deadline; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
}
