import React from "react"
import { View, StyleProp, ViewStyle, Text as RNText, TextStyle } from "react-native"
import Svg, { Path, Circle, Line, Defs, LinearGradient, Stop } from "react-native-svg"

import { Card } from "./Card"
import { Text } from "./Text"

interface TemperatureGaugeProps {
  currentTemperature: number
  highBoundary: number
  lowBoundary: number
  condition: "ABOVE_HIGH" | "BELOW_LOW"
  style?: StyleProp<ViewStyle>
}

const GAUGE_SIZE = 280
const RADIUS = 120
const MAX_TEMP = 100

export const TemperatureGauge: React.FC<TemperatureGaugeProps> = ({
  currentTemperature,
  highBoundary,
  lowBoundary,
  style,
}) => {
  const temp = currentTemperature

  const normalized = Math.max(0, Math.min(100, (temp / MAX_TEMP) * 100))
  const rotation = 135 + (270 * normalized) / 100

  const isBelowLow = temp < lowBoundary
  const isAboveHigh = temp > highBoundary

  let statusText = "Optimal"
  let statusColor = "#388E3C"

  if (isBelowLow) {
    statusText = "Too Cold!"
    statusColor = "#29B6F6"
  } else if (isAboveHigh) {
    statusText = "Too Hot!"
    statusColor = "#E53935"
  }

  const tempColor = isBelowLow ? "#29B6F6" : isAboveHigh ? "#E53935" : "#333"

  const centerX = GAUGE_SIZE / 2
  const centerY = GAUGE_SIZE / 2

  const createArc = (startPct: number, endPct: number) => {
    const startAngle = 135
    const totalAngle = 270
    const startA = startAngle + (totalAngle * startPct) / 100
    const endA = startAngle + (totalAngle * endPct) / 100
    const startR = (startA * Math.PI) / 180
    const endR = (endA * Math.PI) / 180
    const x1 = centerX + RADIUS * Math.cos(startR)
    const y1 = centerY + RADIUS * Math.sin(startR)
    const x2 = centerX + RADIUS * Math.cos(endR)
    const y2 = centerY + RADIUS * Math.sin(endR)
    return `M ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 0 1 ${x2} ${y2}`
  }

  const needleX = centerX + (RADIUS - 20) * Math.cos((rotation * Math.PI) / 180)
  const needleY = centerY + (RADIUS - 20) * Math.sin((rotation * Math.PI) / 180)

  const lowPct = (lowBoundary / MAX_TEMP) * 100
  const highPct = (highBoundary / MAX_TEMP) * 100

  const gaugeContent = (
    <View style={$gaugeContainer}>
      <Svg width={GAUGE_SIZE} height={GAUGE_SIZE}>
        <Defs>
          <LinearGradient id="coldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#29B6F6" />
            <Stop offset="100%" stopColor="#0288D1" />
          </LinearGradient>
          <LinearGradient id="optimalGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#81C784" />
            <Stop offset="100%" stopColor="#388E3C" />
          </LinearGradient>
          <LinearGradient id="hotGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#EF5350" />
            <Stop offset="100%" stopColor="#C62828" />
          </LinearGradient>
        </Defs>

        <Circle
          cx={centerX}
          cy={centerY}
          r={RADIUS + 8}
          fill="none"
          stroke="#DDD"
          strokeWidth={3}
        />

        <Path d={createArc(0, lowPct)} stroke="url(#coldGradient)" strokeWidth={18} fill="none" />
        <Path
          d={createArc(lowPct, highPct)}
          stroke="url(#optimalGradient)"
          strokeWidth={18}
          fill="none"
        />
        <Path d={createArc(highPct, 100)} stroke="url(#hotGradient)" strokeWidth={18} fill="none" />

        <Line
          x1={centerX}
          y1={centerY}
          x2={needleX}
          y2={needleY}
          stroke="#222"
          strokeWidth={8}
          strokeLinecap="round"
        />
        <Line
          x1={centerX}
          y1={centerY}
          x2={needleX}
          y2={needleY}
          stroke="#555"
          strokeWidth={5}
          strokeLinecap="round"
        />

        <Circle cx={centerX} cy={centerY} r={12} fill="#444" />
        <Circle cx={centerX} cy={centerY} r={8} fill="#777" />
      </Svg>

      <View style={$tempDisplay}>
        <RNText style={[$tempText, { color: tempColor }]}>{temp.toFixed(1)}°C</RNText>
        <RNText style={[$statusText, { color: statusColor }]}>{statusText}</RNText>
      </View>

      <View style={$legend}>
        <View style={$legendItem}>
          <View style={[$legendDot, { backgroundColor: "#29B6F6" }]} />
          <Text text="Too Cold" style={$legendLabel} />
        </View>
        <View style={$legendItem}>
          <View style={[$legendDot, { backgroundColor: "#388E3C" }]} />
          <Text text="Optimal" style={$legendLabel} />
        </View>
        <View style={$legendItem}>
          <View style={[$legendDot, { backgroundColor: "#C62828" }]} />
          <Text text="Too Hot" style={$legendLabel} />
        </View>
      </View>

      <View style={$bounds}>
        <Text text="0°" style={$boundLabel} />
        <Text text={`${lowBoundary}°`} style={$boundLabel} />
        <Text text={`${highBoundary}°`} style={$boundLabel} />
        <Text text={`${MAX_TEMP}°`} style={$boundLabel} />
      </View>
    </View>
  )

  return (
    <Card
      style={style}
      heading={`${lowBoundary}°C - ${highBoundary}°C`}
      ContentComponent={gaugeContent}
    />
  )
}

const $gaugeContainer: ViewStyle = {
  alignItems: "center",
  paddingVertical: 16,
}

const $tempDisplay: ViewStyle = {
  alignItems: "center",
  marginBottom: 16,
}

const $tempText: TextStyle = {
  fontSize: 48,
  fontWeight: "bold",
  fontFamily: "monospace",
}

const $statusText: TextStyle = {
  fontSize: 20,
  fontWeight: "600",
  marginTop: 6,
}

const $legend: ViewStyle = {
  flexDirection: "row",
  justifyContent: "center",
  gap: 24,
  marginBottom: 16,
}

const $legendItem: ViewStyle = {
  flexDirection: "row",
  alignItems: "center",
}

const $legendDot: ViewStyle = {
  width: 18,
  height: 18,
  borderRadius: 9,
  marginRight: 6,
}

const $legendLabel: TextStyle = {
  fontSize: 16,
}

const $bounds: ViewStyle = {
  flexDirection: "row",
  justifyContent: "space-between",
  width: "85%",
}

const $boundLabel: TextStyle = {
  fontSize: 16,
  fontWeight: "600",
}
