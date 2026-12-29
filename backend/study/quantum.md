Quantum Computing Concepts & Mathematical Foundations|Quantum Developer|Beginner|Fractions, squares and square roots|Predict ideal single-qubit observations and explain why counts alone cannot identify a prepared state.
# From amplitudes to observations|IBM Quantum Learning • Quantum information|https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/single-systems/quantum-information
## Translate a state into probabilities
A hardware team sends two numbers describing a prepared qubit. In this exercise the numbers are real amplitudes in the computational basis. The first belongs to outcome zero and the second to outcome one. A measurement in this basis returns one classical outcome per preparation. You cannot read both amplitudes from one shot.

Consider amplitudes 0.6 and 0.8. Square each to obtain the corresponding probabilities. Zero occurs with probability 0.36 and one with probability 0.64. Their sum is one, so the vector is normalised. More generally amplitudes can be complex and the probability uses squared magnitude.

The pair 0.5 and 0.5 looks like a fair coin but fails the amplitude test. The squared values sum to one half. For a balanced real state choose one divided by the square root of two in both positions. Each square contributes one half.

Before interpreting a spreadsheet ask whether its columns are amplitudes, probabilities or counts. Squaring a probability a second time can produce a plausible number with the wrong meaning. Write units above each column, including the basis used and the number of preparations.
> (0.6, 0.8) → (0.36, 0.64) → expected 36 zeros in 100
## Read a histogram cautiously
A shot is one experimental run. Imagine repeating the same ideal preparation 100 times independently. Multiplying the probability of one by the number of shots gives an expected count of 64. An expectation is an average across many such batches. It does not reserve exactly 64 slots in each batch.

Suppose one batch returns 61 ones and a second returns 68. Combine counts before dividing. Together you have 129 ones in 200 trials, an observed fraction of 0.645. For batches of unequal size a simple average of percentages gives the smaller batch too much weight.

If the hardware differs from your prediction, separate sampling variation from systematic effects. Check that both jobs used the same preparation and readout basis. Record calibration context and rerun a known reference state. A small discrepancy alone cannot locate an error in a particular component.

A defensible report states the prediction, the observation, the shot count and the assumptions. It avoids claims of useful computational advantage. Reproducing a two-outcome distribution is also easy with a classical computer.
## Test what the basis conceals
Compare a balanced pair of positive amplitudes with a pair where the second amplitude is negative. Squaring removes the sign. Both give equally likely zero and one in the original basis. Even a very large sample of those outcomes cannot distinguish these ideal states.

A Hadamard gate transforms real inputs a and b into the sum divided by the square root of two and the difference divided by the square root of two. For equal positive inputs the difference vanishes and the first output is one. With opposite signs the sum vanishes and the second output is one.

Prepare fresh copies and apply that gate before measuring. The two cases now predict different deterministic outcomes under the ideal model. The relative sign changed how contributions combined. The experiment illustrates interference using only addition and subtraction.

Changing both signs together would preserve both output probabilities. This distinguishes a relative sign from an overall sign. In your report specify which gate preceded readout. Omitting that detail makes apparently conflicting histograms impossible to interpret.
> H(a,b) = ((a+b)/√2, (a−b)/√2)
? For amplitude 0.8 what is the probability?|0.64|0.8|Square the magnitude.
? Is (0.5, 0.5) normalised as amplitudes?|No|Yes|The squares sum to one half.
? Does a 64% probability guarantee 64 ones in 100 shots?|No|Yes|Individual batches vary.
? How many ones across batches of 61 and 68 ones?|129|64.5|Pool counts before calculating a fraction.
? What distinguishes the two balanced relative signs here?|Apply Hadamard before measuring|Collect more original-basis counts|The transformed sums and differences reveal interference.
! Two devices report different counts.|Check shots and measurement basis|Declare one device faulty|Sampling and settings both matter.|The bases match but counts differ by one in a hundred.|Repeat controlled batches|Claim a hardware advantage|One difference cannot establish a systematic effect.
~ Plan an ideal prediction|Specify the basis|Check amplitude normalisation|Compute outcome probabilities|Scale by shot count|Expected counts depend on the chosen measurement.
$ Review a device report|A supplier claims a balanced histogram proves a positive relative sign.|Give a counterexample and propose a second experiment. State the ideal outcomes.|Change only the second sign.|Opposite signs also balance. A Hadamard on fresh preparations gives zero for equal positive signs and one for opposite signs.|Valid counterexample|Explicit basis change|Separates ideal predictions from hardware evidence
: Shot|A single run of a preparation and measurement.
: Amplitude|A weight whose squared magnitude gives an outcome probability in the chosen basis.
