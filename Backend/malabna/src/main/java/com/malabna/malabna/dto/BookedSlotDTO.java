
package com.malabna.malabna.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalTime;

@Getter
@Setter
public class BookedSlotDTO {

    private LocalTime startTime;
    private LocalTime endTime;

    public BookedSlotDTO(LocalTime startTime, LocalTime endTime) {
        this.startTime = startTime;
        this.endTime = endTime;
    }
}
