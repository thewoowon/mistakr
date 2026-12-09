import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Text as SvgText, G } from 'react-native-svg';
import { Node, Edge, LayoutNode, NodeType } from '../types';
import {
  layoutNodes,
  getNodeColor,
  NODE_RADIUS,
  filterNodesByTime,
} from '../utils/graphLayout';
import { colors, typography } from '../constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRAPH_HEIGHT = 300;
const CONTAINER_PADDING = 8;

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;

interface NodeGraphProps {
  nodes: Node[];
  edges: Edge[];
  currentTime?: number; // 이 시간까지의 노드만 표시
  onNodePress?: (node: LayoutNode) => void;
  width?: number;
}

export function NodeGraph({
  nodes,
  edges,
  currentTime,
  onNodePress,
  width = SCREEN_WIDTH - 40,
}: NodeGraphProps) {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  // SVG 내부 실제 그리기 영역 (container padding 제외)
  const svgWidth = width - CONTAINER_PADDING * 2;

  const layoutedNodes = useMemo(() => {
    return layoutNodes(nodes, svgWidth);
  }, [nodes, svgWidth]);

  // currentTime이 있으면 필터링, 없으면 전체 표시
  const displayNodes = useMemo(() => {
    if (currentTime === undefined) return layoutedNodes;
    return filterNodesByTime(layoutedNodes, currentTime);
  }, [layoutedNodes, currentTime]);

  const nodeMap = useMemo(() => {
    const map = new Map<number, LayoutNode>();
    layoutedNodes.forEach((node: LayoutNode) => {
      map.set(node.nodeId, node);
    });
    return map;
  }, [layoutedNodes]);

  const visibleNodeIds = useMemo(() => {
    return new Set(displayNodes.map((n: LayoutNode) => n.nodeId));
  }, [displayNodes]);

  const visibleEdges = useMemo(() => {
    return edges.filter(
      edge =>
        visibleNodeIds.has(edge.fromNode) && visibleNodeIds.has(edge.toNode),
    );
  }, [edges, visibleNodeIds]);

  const pinchGesture = Gesture.Pinch()
    .onUpdate(e => {
      const newScale = savedScale.value * e.scale;
      scale.value = Math.min(Math.max(newScale, MIN_SCALE), MAX_SCALE);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
    });

  const panGesture = Gesture.Pan()
    .onUpdate(e => {
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      scale.value = withSpring(1);
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      savedScale.value = 1;
      savedTranslateX.value = 0;
      savedTranslateY.value = 0;
    });

  const composedGesture = Gesture.Simultaneous(
    pinchGesture,
    panGesture,
    doubleTapGesture,
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <View style={[styles.container, { width }]}>
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[styles.graphContainer, animatedStyle]}>
          <Svg width={svgWidth} height={GRAPH_HEIGHT}>
            {/* Edges */}
            {visibleEdges.map(edge => {
              const fromNode = nodeMap.get(edge.fromNode);
              const toNode = nodeMap.get(edge.toNode);
              if (!fromNode || !toNode) return null;

              return (
                <Line
                  key={edge.id}
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth={1.5}
                  strokeDasharray={
                    edge.edgeType === 'cause' ? '5,5' : undefined
                  }
                />
              );
            })}

            {/* Nodes */}
            {displayNodes.map((node: LayoutNode) => (
              // 그래프는 "무너지는 모양"만 보여준다. 사건 내용은 노드를 눌러 모달로 본다.
              <G key={node.id} onPress={() => onNodePress?.(node)}>
                <Circle cx={node.x} cy={node.y} r={NODE_RADIUS + 12} fill="transparent" />
                <Circle
                  cx={node.x}
                  cy={node.y}
                  r={NODE_RADIUS}
                  fill={getNodeColor(node.nodeType)}
                  stroke={colors.surface}
                  strokeWidth={3}
                />
                {node.date && (
                  <SvgText
                    x={node.x}
                    y={node.y + NODE_RADIUS + 16}
                    fontSize={11}
                    fontWeight="600"
                    fill={colors.text.secondary}
                    textAnchor="middle"
                  >
                    {node.date.slice(0, 4)}
                  </SvgText>
                )}
              </G>
            ))}
          </Svg>
        </Animated.View>
      </GestureDetector>
      <View style={styles.legend} pointerEvents="none">
        {LEGEND.map(item => (
          <View key={item.type} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: getNodeColor(item.type) }]} />
            <Text style={styles.legendText}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const LEGEND: { type: NodeType; label: string }[] = [
  { type: 'start', label: '시작' },
  { type: 'funding', label: '투자' },
  { type: 'crisis', label: '위기' },
  { type: 'shutdown', label: '폐업' },
];

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 8,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
  graphContainer: {
    flex: 1,
  },
  legend: {
    position: 'absolute',
    top: 12,
    right: 14,
    flexDirection: 'row',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendText: {
    ...typography.micro,
    color: colors.text.tertiary,
  },
});
