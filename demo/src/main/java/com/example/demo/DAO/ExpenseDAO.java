
package com.example.demo.DAO;

import java.util.List;

import org.springframework.stereotype.Component;

import com.example.demo.Model.ExpenseEntity;
import com.example.demo.Repository.ExpenseRepository;

@Component
public class ExpenseDAO {

    ExpenseRepository er;

    public ExpenseDAO(ExpenseRepository er) {
        this.er = er;
    }

    // Add Expense
    public ExpenseEntity addExpense(ExpenseEntity e) {

        if (e.getAmount() <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        if (e.getTitle() == null || e.getTitle().isBlank()) {
            throw new RuntimeException("Expense title is required");
        }

        if (e.getExpenseDate() == null) {
            throw new RuntimeException("Expense date is required");
        }

        return er.save(e);
    }

    // Get All Expenses
    public List<ExpenseEntity> getAllExpenses() {

        return er.findAll();
    }

    // Get Expense By ID
    public ExpenseEntity getExpenseById(Long id) {

        return er.findById(id).get();
    }

    // Delete Expense
    public String deleteExpense(Long id) {

        er.deleteById(id);

        return "Expense deleted successfully";
    }

    // Update Expense
    public ExpenseEntity updateExpense(Long id, ExpenseEntity e) {

        ExpenseEntity old = er.findById(id).get();

        if (e.getAmount() <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        if (e.getTitle() == null || e.getTitle().isBlank()) {
            throw new RuntimeException("Expense title is required");
        }

        if (e.getExpenseDate() == null) {
            throw new RuntimeException("Expense date is required");
        }

        old.setTitle(e.getTitle());
        old.setAmount(e.getAmount());
        old.setCategory(e.getCategory());
        old.setPaymentMode(e.getPaymentMode());
        old.setDescription(e.getDescription());
        old.setExpenseDate(e.getExpenseDate());

        return er.save(old);
    }
}
