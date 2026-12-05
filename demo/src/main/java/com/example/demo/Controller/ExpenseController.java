
package com.example.demo.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.example.demo.Model.ExpenseEntity;
import com.example.demo.Service.ExpenseService;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "*")
public class ExpenseController {

    ExpenseService es;

    public ExpenseController(ExpenseService es) {
        this.es = es;
    }

    // POST - Add Expense
    @PostMapping
    public ExpenseEntity addExpense(@RequestBody ExpenseEntity e) {

        return es.addExpense(e);
    }

    // GET - Get All Expenses
    @GetMapping
    public List<ExpenseEntity> getAllExpenses() {

        return es.getAllExpenses();
    }

    // GET - Get Expense By ID
    @GetMapping("/{id}")
    public ExpenseEntity getExpenseById(@PathVariable Long id) {

        return es.getExpenseById(id);
    }

    // DELETE - Delete Expense
    @DeleteMapping("/{id}")
    public String deleteExpense(@PathVariable Long id) {

        return es.deleteExpense(id);
    }

    // PUT - Update Expense
    @PutMapping("/{id}")
    public ExpenseEntity updateExpense(
            @PathVariable Long id,
            @RequestBody ExpenseEntity e) {

        return es.updateExpense(id, e);
    }
}
