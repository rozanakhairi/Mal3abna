
package com.malabna.malabna.controller;

import com.malabna.malabna.dto.FieldRequestDTO;
import com.malabna.malabna.dto.FieldResponseDTO;
import com.malabna.malabna.service.FieldService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fields")
public class FieldController {

    @Autowired
    private FieldService fieldService;

    // Get all fields
    @GetMapping
    public List<FieldResponseDTO> getAllFields() {
        return fieldService.getAllFields();
    }

    // Get field by ID
    @GetMapping("/{id}")
    public FieldResponseDTO getFieldById(@PathVariable Long id) {
        return fieldService.getFieldById(id);
    }

    // Get fields by owner
    @GetMapping("/owner/{ownerId}")
    public List<FieldResponseDTO> getFieldsByOwner(@PathVariable Long ownerId) {
        return fieldService.getFieldsByOwner(ownerId);
    }

    // Get available fields
    @GetMapping("/available")
    public List<FieldResponseDTO> getAvailableFields() {
        return fieldService.getAvailableFields();
    }

    // Create new field
    @PostMapping
    public FieldResponseDTO createField(@RequestBody FieldRequestDTO request) {
        return fieldService.createField(request);
    }

    // Update existing field
    @PutMapping("/{id}")
    public FieldResponseDTO updateField(
            @PathVariable Long id,
            @RequestBody FieldRequestDTO request) {
        return fieldService.updateField(id, request);
    }

    // Update field availability
    @PatchMapping("/{id}/availability")
    public FieldResponseDTO updateFieldAvailability(
            @PathVariable Long id,
            @RequestParam boolean available) {
        return fieldService.updateFieldAvailability(id, available);
    }

    // Delete field
    @DeleteMapping("/{id}")
    public void deleteField(@PathVariable Long id) {
        fieldService.deleteField(id);
    }
}
