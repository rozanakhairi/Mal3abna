
package com.malabna.malabna.service;

import com.malabna.malabna.dto.FieldRequestDTO;
import com.malabna.malabna.dto.FieldResponseDTO;

import java.util.List;

public interface FieldService {

    // Get all fields
    List<FieldResponseDTO> getAllFields();

    // Get field by ID
    FieldResponseDTO getFieldById(Long id);

    // Get fields by owner
    List<FieldResponseDTO> getFieldsByOwner(Long ownerId);

    // Get available fields
    List<FieldResponseDTO> getAvailableFields();

    // Create new field
    FieldResponseDTO createField(FieldRequestDTO request);

    // Update existing field
    FieldResponseDTO updateField(Long id, FieldRequestDTO request);

    // Update field availability
    FieldResponseDTO updateFieldAvailability(Long id, boolean available);

    // Delete field
    void deleteField(Long id);
}
