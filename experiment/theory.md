# Theory

## 1. Introduction

Regenerative braking is an energy recovery technology used in electric vehicles (EVs) and hybrid electric vehicles (HEVs). It helps recover a portion of the vehicle's kinetic energy during braking and converts it into electrical energy, which can be stored in the battery.

In conventional braking systems, most of the vehicle's kinetic energy is converted into heat due to friction between the brake components. Regenerative braking helps reduce this energy loss by using the electric motor as a generator.

## 2. Working Principle

The working principle of regenerative braking is based on energy conversion.

During normal driving, the electric motor converts electrical energy from the battery into mechanical energy to rotate the wheels.

During suitable braking or deceleration:
1. The vehicle's wheels drive the electric motor.
2. The motor operates as a generator.
3. Mechanical energy is converted into electrical energy.
4. Power electronics control the generated electrical energy.
5. The recovered energy is supplied to the battery when the battery can accept it.

The conventional friction braking system works alongside regenerative braking to provide the required braking force.

## 3. Mathematical Model

### Kinetic Energy

The kinetic energy of a moving vehicle is calculated using:

**KE = ½ × m × v²**

Where:

- KE = Kinetic Energy (Joule)
- m = Mass of vehicle (kg)
- v = Velocity of vehicle (m/s)

Velocity conversion:

**v (m/s) = Speed (km/h) ÷ 3.6**

### Recovered Energy

The simplified recovered energy is calculated as:

**Er = KE × η**

Where:

- Er = Recovered energy
- KE = Initial kinetic energy
- η = Overall regenerative efficiency (decimal)

For example, an efficiency of 60% is represented as 0.60.

Actual energy recovery also depends on battery condition, motor and inverter limits, vehicle speed and braking demand.

### Energy Recovery Ratio

**Recovery Ratio (%) = (Recovered Energy ÷ Initial Kinetic Energy) × 100**

This ratio indicates the percentage of initial kinetic energy recovered in the simplified model.

## 4. Main Components

### A. Electric Motor
The electric motor drives the vehicle during normal operation and works as a generator during regenerative braking.

### B. Battery
The battery stores the recovered electrical energy for future use.

### C. Inverter and Power Electronics
These components control the flow and conversion of electrical energy between the motor and battery.

### D. Electronic Control Unit (ECU)
The control unit coordinates regenerative braking with the conventional braking system.

### E. Friction Brakes
Friction brakes provide additional braking force whenever regenerative braking cannot provide the required deceleration.

## 5. Factors Affecting Regenerative Braking

1. **Vehicle Speed:** The kinetic energy available for recovery depends on vehicle speed.
2. **Vehicle Mass:** A heavier vehicle has greater kinetic energy at the same speed.
3. **Braking Intensity:** The braking demand influences how much energy can be recovered.
4. **Regenerative Efficiency:** Motor and power-electronics efficiency affect energy recovery.
5. **Battery State of Charge:** A nearly full battery may have limited capacity to accept recovered energy.
6. **Road Conditions:** Tyre grip and road conditions can limit regenerative braking.

## 6. Application in Indian Conditions

Regenerative braking can be useful in Indian cities where vehicles frequently slow down and stop because of traffic signals, congestion and changing traffic conditions.

Electric two-wheelers, electric cars, buses and other electric vehicles can use regenerative braking to recover some energy during suitable deceleration.

The actual energy savings depend on vehicle design, traffic, driving style, road conditions and battery characteristics.

## 7. Advantages

- Improves overall energy efficiency.
- Recovers some energy that would otherwise be lost as heat.
- Can help improve electric vehicle driving range.
- May reduce wear on conventional friction brakes.
- Supports more efficient electric vehicle operation.

## 8. Limitations

- Energy recovery is not 100% efficient.
- Battery charging capacity can limit energy recovery.
- Regenerative braking performance varies with vehicle speed.
- Motor and inverter limitations affect recovery.
- Friction brakes are still necessary for reliable vehicle braking.

## 9. Conclusion

Regenerative braking is an important technology in electric and hybrid vehicles. It converts a portion of the vehicle's kinetic energy into electrical energy during suitable braking conditions.

This experiment demonstrates the basic working principle and uses a simplified mathematical model to study how vehicle mass, speed, braking intensity, regenerative efficiency and battery state of charge influence energy recovery.

The simulation is intended for educational purposes and does not represent a validated vehicle braking controller.