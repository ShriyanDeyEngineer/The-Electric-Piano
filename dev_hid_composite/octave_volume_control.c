/* Items related to definitions for the octave and volume control functions */
#include "pico/stdlib.h"
#include <stdio.h>
#include <stdint.h>
#include <stdbool.h>

#include "tusb.h"

#include "hardware/gpio.h"
#include "hardware/adc.h"

#include "octave_volume_control.h"

bool octave_pot_is_calibrated = false;
int octavePotReading = 0;
int nth_octavePotReading = 0;
bool getActualOctavePotReadingAverageIsCalibrated = false;
int pastOctavePotReadings[NUM_PAST_OCTAVE_POT_READINGS];
int sumOfPastOctavePotReadings = 0;
int currOctave = 4;
int prevOctave = 4;

void octaveControl_init()
{
    adc_init();
    adc_gpio_init(OCTAVE_POT_READING_PIN);

    // Multiple ADC pins, only one converter, need to select input channel corresponding to OCTAVE_POT_READING_PIN
    adc_select_input(OCTAVE_POT_ADC_INPUT_CHANNEL);

    gpio_init(OCTAVE_POT_IS_CALIBRATED_LED);
    gpio_set_dir(OCTAVE_POT_IS_CALIBRATED_LED, GPIO_OUT);
    gpio_put(OCTAVE_POT_IS_CALIBRATED_LED, false);
}

bool octavePotIsRecalibrated()
{
    int potReadingAvg = getActualOctavePotReadingAverage();
    if(potReadingAvg > 1000 && potReadingAvg < 3000)
    { 
        gpio_put(OCTAVE_POT_IS_CALIBRATED_LED, true);
        return true; 
    }

    return false;
}

int getActualOctavePotReadingAverage()
{
    if(!getActualOctavePotReadingAverageIsCalibrated)
    {
        for(int i = 0; i < NUM_PAST_OCTAVE_POT_READINGS; i++)
        {
            octavePotReading = adc_read();
            pastOctavePotReadings[i] = octavePotReading;
            sumOfPastOctavePotReadings += pastOctavePotReadings[i];
        }
        getActualOctavePotReadingAverageIsCalibrated = true;
        return sumOfPastOctavePotReadings / NUM_PAST_OCTAVE_POT_READINGS;
    }

    octavePotReading = adc_read();

    // Moving average implementation for geting the actual octave potentiometer ADC reading
    sumOfPastOctavePotReadings -= pastOctavePotReadings[nth_octavePotReading];
    pastOctavePotReadings[nth_octavePotReading] = octavePotReading;
    sumOfPastOctavePotReadings += pastOctavePotReadings[nth_octavePotReading];
    nth_octavePotReading++;

    if(nth_octavePotReading > NUM_PAST_OCTAVE_POT_READINGS - 1){ nth_octavePotReading = 0; }

    return sumOfPastOctavePotReadings / NUM_PAST_OCTAVE_POT_READINGS;
}

// returns either HID_KEY_PERIOD or HID_KEY_COMMA
uint8_t getOctaveShift()
{
    int reading = getActualOctavePotReadingAverage();

    /* MORE OCTAVES, MORE COMPLETE FEATURE, BUT HIGHER CHANCE OF ERATIC BEHAVIOUR */
    /*if(reading < OCTAVE_1_UPPER_THRESHOLD) // to octave 1
    { currOctave = 1; }

    else if(reading > OCTAVE_2_LOWER_THRESHOLD && reading < OCTAVE_2_UPPER_THRESHOLD) // to octave 2
    { currOctave = 2; }

    else if(reading > OCTAVE_3_LOWER_THRESHOLD && reading < OCTAVE_3_UPPER_THRESHOLD) // to octave 3
    { currOctave = 3; }

    else if(reading > OCTAVE_4_LOWER_THRESHOLD && reading < OCTAVE_4_UPPER_THRESHOLD) // to octave 4
    { currOctave = 4; }

    else if(reading > OCTAVE_5_LOWER_THRESHOLD && reading < OCTAVE_5_UPPER_THRESHOLD) // to octave 5
    { currOctave = 5; }

    else if(reading > OCTAVE_6_LOWER_THRESHOLD && reading < OCTAVE_6_UPPER_THRESHOLD) // to octave 6
    { currOctave = 6; }

    else if(reading > OCTAVE_7_LOWER_THRESHOLD) // to octave 7
    { currOctave = 7; }*/

    /* LESS OCTAVES, LOWER CHANCE OF ERATIC BEHAVIOUR AND HIGHER CHANCE OF BETTER FUNCTIONALITY, BUT LESS COMPLETE FEATURE */
    if(reading > 3300) // to octave 3
    { currOctave = 3; }

    else if(reading > 1000 && reading < 3000) // to octave 4
    { currOctave = 4; }

    else if(reading < 700) // to octave 5
    { currOctave = 5; }


    if(currOctave > prevOctave) // case: going up an octave
    { 
        //gpio_put(OCTAVE_POT_IS_CALIBRATED_LED, true);
        prevOctave = currOctave;
        return HID_KEY_PERIOD; 
    } 
    else if(currOctave < prevOctave) // case: going down an octave
    { 
        //gpio_put(OCTAVE_POT_IS_CALIBRATED_LED, false);
        prevOctave = currOctave;
        return HID_KEY_COMMA; 
    } 
    return 0; // case: no octave shift
}







/* TODO - VOLUME CONTROL */



