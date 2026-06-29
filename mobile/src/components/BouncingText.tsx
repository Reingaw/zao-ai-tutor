import { useEffect, useRef } from 'react';
import { Animated, Dimensions, View, StyleSheet } from 'react-native';

interface BouncingtextProps {
  readonly text: string;
}

export function Bouncingtext({ text }: BouncingtextProps) {
  const chars = Array.from(text);

  const animatedValues = useRef(chars.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // 1. Criamos um array com todas as sequências de animação
    const animations = animatedValues.map((anim, index) => {
      return Animated.sequence([
        // 2. O delay agora é um método nativo, garantindo a sincronia perfeita
        Animated.delay(index * 100),
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: -20,
              duration: 600,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 600,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 1800,
              useNativeDriver: true,
            }),
          ]),
        ),
      ]);
    });

    // 3. Executamos todas as animações ao mesmo tempo
    Animated.parallel(animations).start();

    // Cleanup: interrompe as animações ao desmontar
    return () => {
      animatedValues.forEach(anim => anim.stopAnimation());
    };
  }, [animatedValues]);

  const { width } = Dimensions.get('window');
  const isMobile = width <= 768;

  return (
    <View testID="bouncingMessage" style={styles.wavyWrapper}>
      <View style={styles.wavy}>
        {chars.map((char, index) => (
          <Animated.Text
            key={`${char}-${index}`}
            testID="bouncingMessageChar"
            style={[
              styles.wavyChar,
              {
                transform: [{ translateY: animatedValues[index] }],
                fontSize: isMobile ? 28 : 64,
              },
            ]}
          >
            {char === '_' ? '\u00A0' : char}
          </Animated.Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wavyWrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wavy: {
    position: 'relative',
    flexDirection: 'row',
  },
  wavyChar: {
    position: 'relative',
    bottom: 10,
    color: 'inherit',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
});
