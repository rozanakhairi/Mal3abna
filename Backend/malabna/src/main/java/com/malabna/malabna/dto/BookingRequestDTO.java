
package com.malabna.malabna.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@Setter
public class BookingRequestDTO {

    private Long playerId;

    private Long fieldId;

    private LocalDate bookingDate;

    private LocalTime startTime;

    private LocalTime endTime;
}

