
package com.malabna.malabna.service;

import com.malabna.malabna.dto.FieldRequestDTO;
import com.malabna.malabna.dto.FieldResponseDTO;
import com.malabna.malabna.entity.Field;
import com.malabna.malabna.entity.User;
import com.malabna.malabna.repository.FieldRepository;
import com.malabna.malabna.repository.UserRepository;
import com.malabna.malabna.repository.BookingRepository;
import com.malabna.malabna.exception.NotFoundException;
import com.malabna.malabna.exception.BadRequestException;
import com.malabna.malabna.exception.UnauthorizedException;
import com.malabna.malabna.exception.ConflictException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class FieldServiceImpl implements FieldService {

    @Autowired
    private FieldRepository fieldRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookingRepository bookingRepository;

    // Get the currently logged-in user
    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || authentication.getName() == null) {
            throw new UnauthorizedException("User is not logged in");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new NotFoundException("User not found"));
    }

    // Check if the current user is ADMIN
    private boolean isAdmin() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        return authentication != null
                && authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));
    }

    // Convert Field entity to response DTO
    private FieldResponseDTO convertToDTO(Field field) {

        FieldResponseDTO response = new FieldResponseDTO();

        response.setId(field.getId());
        response.setName(field.getName());
        response.setLocation(field.getLocation());
        response.setDescription(field.getDescription());
        response.setPricePerHour(field.getPricePerHour());
        response.setImageUrl(field.getImageUrl());
        response.setSportType(field.getSportType());
        response.setAvailable(field.getAvailable());
        response.setOwnerId(field.getOwner().getId());

        return response;
    }

    @Override
    public List<FieldResponseDTO> getAllFields() {
        return fieldRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public FieldResponseDTO getFieldById(Long id) {

        Field field = fieldRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Field not found"));

        return convertToDTO(field);
    }

    @Override
    public List<FieldResponseDTO> getFieldsByOwner(Long ownerId) {
        return fieldRepository.findByOwnerId(ownerId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<FieldResponseDTO> getAvailableFields() {
        return fieldRepository.findByAvailableTrue()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public FieldResponseDTO createField(FieldRequestDTO request) {

        User owner;

        if (isAdmin()) {

            // Admin can choose the field owner
            owner = userRepository.findById(request.getOwnerId())
                    .orElseThrow(() ->
                            new NotFoundException("Owner not found"));

        } else {

            // Owner can only create a field for themselves
            owner = getCurrentUser();

            if (!"OWNER".equals(owner.getRole())) {
                throw new AccessDeniedException(
                        "Only owners can create fields");
            }
        }

        if (!"OWNER".equals(owner.getRole())) {
            throw new BadRequestException("Selected user is not an owner");
        }

        Field field = new Field();

        field.setName(request.getName());
        field.setLocation(request.getLocation());
        field.setDescription(request.getDescription());
        field.setPricePerHour(request.getPricePerHour());
        field.setImageUrl(request.getImageUrl());
        field.setSportType(request.getSportType());
        field.setAvailable(true);
        field.setOwner(owner);

        return convertToDTO(fieldRepository.save(field));
    }

    @Override
    public FieldResponseDTO updateField(Long id, FieldRequestDTO request) {

        Field field = fieldRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Field not found"));

        // Only Admin or the actual field owner can update it
        if (!isAdmin()) {

            User currentUser = getCurrentUser();

            if (!field.getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException(
                        "You cannot update another owner's field");
            }
        }

        field.setName(request.getName());
        field.setLocation(request.getLocation());
        field.setDescription(request.getDescription());
        field.setPricePerHour(request.getPricePerHour());
        field.setImageUrl(request.getImageUrl());
        field.setSportType(request.getSportType());

        return convertToDTO(fieldRepository.save(field));
    }

    // Update field availability
    @Override
    public FieldResponseDTO updateFieldAvailability(Long id, boolean available) {

        Field field = fieldRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Field not found"));

        // Only Admin or the actual field owner can update availability
        if (!isAdmin()) {

            User currentUser = getCurrentUser();

            if (!field.getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException(
                        "You cannot update another owner's field availability");
            }
        }

        field.setAvailable(available);

        return convertToDTO(fieldRepository.save(field));
    }

    @Override
    public void deleteField(Long id) {

        Field field = fieldRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Field not found"));

        // Only Admin or the actual field owner can delete it
        if (!isAdmin()) {

            User currentUser = getCurrentUser();

            if (!field.getOwner().getId().equals(currentUser.getId())) {
                throw new AccessDeniedException(
                        "You cannot delete another owner's field");
            }
        }

        // Check if the field has any bookings before deleting it
        if (bookingRepository.existsByField_Id(id)) {
            throw new ConflictException(
                    "Cannot delete this field because it has bookings"
            );
        }

        fieldRepository.delete(field);
    }
}
