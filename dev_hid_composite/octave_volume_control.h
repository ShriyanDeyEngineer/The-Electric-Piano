/* Items related to declarations for the octave and volume control functions */
#ifndef KEYS_A
#define KEYS_A

#include <stdint.h>
#include <stdbool.h>

#define OCTAVE_POT_READING_PIN 28
#define OCTAVE_POT_IS_CALIBRATED_LED 3
#define OCTAVE_POT_ADC_INPUT_CHANNEL 2
#define NUM_PAST_OCTAVE_POT_READINGS 10

#define OCTAVE_1_UPPER_THRESHOLD 570
#define OCTAVE_2_LOWER_THRESHOLD 600
#define OCTAVE_2_UPPER_THRESHOLD 1155
#define OCTAVE_3_LOWER_THRESHOLD 1185
#define OCTAVE_3_UPPER_THRESHOLD 1740
#define OCTAVE_4_LOWER_THRESHOLD 1770
#define OCTAVE_4_UPPER_THRESHOLD 2325
#define OCTAVE_5_LOWER_THRESHOLD 2355
#define OCTAVE_5_UPPER_THRESHOLD 2910
#define OCTAVE_6_LOWER_THRESHOLD 2940
#define OCTAVE_6_UPPER_THRESHOLD 3495
#define OCTAVE_7_LOWER_THRESHOLD 3525

extern bool octave_pot_is_calibrated;
extern int octavePotReading;
extern int nth_octavePotReading;
extern bool getActualOctavePotReadingAverageIsCalibrated;
extern int pastOctavePotReadings[NUM_PAST_OCTAVE_POT_READINGS];
extern int sumOfPastOctavePotReadings;
extern int currOctave;
extern int prevOctave;

void octaveControl_init();
bool octavePotIsRecalibrated();
int getActualOctavePotReadingAverage();
uint8_t getOctaveShift();


/* TODO - VOLUME CONTROL */

#endif
