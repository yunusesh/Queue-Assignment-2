# Roller Coaster Queue Simulator (Java M/M/1)

A small web app using a Java HTTP server and an HTML/CSS/JavaScript frontend. It simulates a roller coaster boarding queue as an M/M/1 system.

## Requirements
- Java 17+ (Java 11+ should also work)

## Run
From this project folder:

```bash
javac src/Main.java
java -cp src Main
```

Open http://localhost:8081

## Controls
- **Start** begins simulation
- **Pause** pauses it
- **Reset** clears simulation counters and the line
- **Apply** updates λ (arrival rate) and μ (service rate), in guests per simulated minute

Simulation clock advances at 4× real time. Arrival intervals and service times are independently sampled from exponential distributions. The queue is FIFO with one service position.
