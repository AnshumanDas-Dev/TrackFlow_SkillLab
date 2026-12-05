package com.trackflow.service;

import com.trackflow.entity.Customer;
import com.trackflow.exception.BusinessRuleException;
import com.trackflow.exception.ResourceNotFoundException;
import com.trackflow.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<Customer> findAll(String search) {
        if (search != null && !search.isBlank()) {
            return customerRepository
                    .findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrCityContainingIgnoreCase(
                            search, search, search);
        }
        return customerRepository.findAll();
    }

    public Customer findById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
    }

    public Customer create(Customer customer) {
        if (customerRepository.existsByEmailIgnoreCase(customer.getEmail())) {
            throw new BusinessRuleException("A customer with this email already exists.");
        }
        return customerRepository.save(customer);
    }

    public Customer update(Long id, Customer updated) {
        Customer existing = findById(id);
        if (!existing.getEmail().equalsIgnoreCase(updated.getEmail())
                && customerRepository.existsByEmailIgnoreCase(updated.getEmail())) {
            throw new BusinessRuleException("A customer with this email already exists.");
        }
        existing.setName(updated.getName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setCompanyName(updated.getCompanyName());
        existing.setAddress(updated.getAddress());
        existing.setCity(updated.getCity());
        return customerRepository.save(existing);
    }

    public void delete(Long id) {
        Customer existing = findById(id);
        customerRepository.delete(existing);
    }
}
