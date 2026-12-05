
package com.example.demo.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.DAO.ExpenseDAO;
import com.example.demo.Model.ExpenseEntity;

@Service
public class ExpenseService {

    ExpenseDAO ed;

    public ExpenseService(ExpenseDAO ed) {
        this.ed = ed;
    }

    // Add Expense
    public ExpenseEntity addExpense(ExpenseEntity e) {

        return ed.addExpense(e);
    }

    // Get All Expenses
    public List<ExpenseEntity> getAllExpenses() {

        return ed.getAllExpenses();
    }

    // Get Expense By ID
    public ExpenseEntity getExpenseById(Long id) {

        return ed.getExpenseById(id);
    }

    // Delete Expense
    public String deleteExpense(Long id) {

        return ed.deleteExpense(id);
    }

    // Update Expense
    public ExpenseEntity updateExpense(Long id, ExpenseEntity e) {

        return ed.updateExpense(id, e);
    }
}
