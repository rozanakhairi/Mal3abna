
package com.malabna.malabna.repository;

import com.malabna.malabna.entity.Field;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FieldRepository extends JpaRepository<Field, Long> {

    // Get all fields belonging to an owner
    List<Field> findByOwnerId(Long ownerId);

    // Get available fields
    List<Field> findByAvailableTrue();

    // Check if an owner has any fields
    boolean existsByOwnerId(Long ownerId);
}
