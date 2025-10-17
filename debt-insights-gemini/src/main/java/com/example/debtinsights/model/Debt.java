package com.example.debtinsights.model;

import jakarta.persistence.*;

@Entity
@Table(name = "debts")
public class Debt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private Double totalAmount;
    private Double remainingAmount;
    private Double interestRate;
    private Double minimumPayment;
    private String creditor;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user; // each debt belongs to one user

    // Default constructor (required by JPA)
    public Debt() {}

    // Constructor for convenience
    public Debt(String title, Double totalAmount, Double remainingAmount, Double interestRate,
                Double minimumPayment, String creditor, User user) {
        this.title = title;
        this.totalAmount = totalAmount;
        this.remainingAmount = remainingAmount;
        this.interestRate = interestRate;
        this.minimumPayment = minimumPayment;
        this.creditor = creditor;
        this.user = user;
    }

    // Getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(Double totalAmount) {
        this.totalAmount = totalAmount;
    }

    public Double getRemainingAmount() {
        return remainingAmount;
    }

    public void setRemainingAmount(Double remainingAmount) {
        this.remainingAmount = remainingAmount;
    }

    public Double getInterestRate() {
        return interestRate;
    }

    public void setInterestRate(Double interestRate) {
        this.interestRate = interestRate;
    }

    public Double getMinimumPayment() {
        return minimumPayment;
    }

    public void setMinimumPayment(Double minimumPayment) {
        this.minimumPayment = minimumPayment;
    }

    public String getCreditor() {
        return creditor;
    }

    public void setCreditor(String creditor) {
        this.creditor = creditor;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}


