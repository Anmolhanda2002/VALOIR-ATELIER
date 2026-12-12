import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { useAuthStore } from '../../src/store/authStore';
import { api } from '../../src/services/api';
import { assetUri } from '../../src/config';

interface Message {
  id: string;
  sender: 'user' | 'stylist';
  text: string;
  actions?: Array<'SHOW LOOKS' | 'CREATE OUTFIT' | 'TRY ON'>;
  outfitRec?: {
    title: string;
    imageUrl: string;
    description: string;
  };
}

export default function StylistChatScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'stylist',
      text: `Bonjour ${user?.name || 'Aria'}. I am your personal couture stylist at Valoir Atelier. I have synchronized your style profile (${user?.styleProfile?.preferredStyles?.join(', ') || 'minimal luxury'}) and wardrobe. How may I assist your wardrobe today?`,
      actions: ['SHOW LOOKS', 'CREATE OUTFIT', 'TRY ON'],
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (customMsg?: string) => {
    const textToSend = customMsg || inputText;
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text: textToSend,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const res = await api.post('/stylist/chat', { message: textToSend });
      if (res.data.success) {
        const stylistMsg: Message = {
          id: `msg_st_${Date.now()}`,
          sender: 'stylist',
          text: res.data.reply,
          actions: res.data.suggestedActions || ['SHOW LOOKS', 'TRY ON'],
          outfitRec: res.data.outfitRecommendations?.[0],
        };
        setMessages((prev) => [...prev, stylistMsg]);
        setIsTyping(false);
        return;
      }
    } catch {}

    // Fallback response
    setTimeout(() => {
      const fallbackMsg: Message = {
        id: `msg_st_${Date.now()}`,
        sender: 'stylist',
        text: `For this silhouette, I recommend our Minimalist Crepe Column Gown in Ivory or Obsidian. Based on your measurements and fabric preferences, a structured boat neck accentuates your shoulder line elegantly.`,
        actions: ['SHOW LOOKS', 'TRY ON', 'CREATE OUTFIT'],
        outfitRec: {
          title: 'Minimalist Ivory Silk Column Gown',
          imageUrl: '/assets/concept1.jpg',
          description: 'Integrated cape drape in silk crepe.',
        },
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      setIsTyping(false);
    }, 800);
  };

  const handleActionClick = (action: string) => {
    if (action === 'SHOW LOOKS') {
      router.push('/(tabs)/explore');
    } else if (action === 'TRY ON') {
      router.push('/(tabs)/tryon');
    } else if (action === 'CREATE OUTFIT') {
      router.push('/(tabs)/create');
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="YOUR AI STYLIST"
        subtitle="PERSONAL COUTURE ADVISOR"
        rightAction={
          <View style={styles.contextBadge}>
            <Text style={styles.contextText}>WARDROBE SYNCED</Text>
          </View>
        }
      />

      <ScrollView contentContainerStyle={styles.chatScroll} showsVerticalScrollIndicator={false}>
        {messages.map((m) => (
          <View
            key={m.id}
            style={[
              styles.messageRow,
              m.sender === 'user' ? styles.userRow : styles.stylistRow,
            ]}
          >
            {m.sender === 'stylist' && (
              <View style={styles.stylistAvatar}>
                <Text style={styles.avatarSymbol}>V</Text>
              </View>
            )}

            <View style={[styles.bubble, m.sender === 'user' ? styles.userBubble : styles.stylistBubble]}>
              <Text style={[styles.bubbleText, m.sender === 'user' ? styles.userText : styles.stylistText]}>
                {m.text}
              </Text>

              {/* Recommended Outfit Card */}
              {m.outfitRec && (
                <TouchableOpacity
                  style={styles.recCard}
                  activeOpacity={0.85}
                  onPress={() => router.push('/(tabs)/explore')}
                >
                  <Image source={{ uri: assetUri(m.outfitRec.imageUrl) }} style={styles.recImg} resizeMode="cover" />
                  <View style={styles.recInfo}>
                    <Text style={styles.recTag}>✦ RECOMMENDED SILHOUETTE</Text>
                    <Text style={styles.recTitle}>{m.outfitRec.title}</Text>
                    <Text style={styles.recDesc}>{m.outfitRec.description}</Text>
                  </View>
                </TouchableOpacity>
              )}

              {/* Suggested Action Chips */}
              {m.actions && (
                <View style={styles.actionChips}>
                  {m.actions.map((act) => (
                    <TouchableOpacity
                      key={act}
                      activeOpacity={0.7}
                      style={styles.chip}
                      onPress={() => handleActionClick(act)}
                    >
                      <Text style={styles.chipText}>{act} →</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </View>
        ))}

        {isTyping && (
          <View style={[styles.messageRow, styles.stylistRow]}>
            <View style={styles.stylistAvatar}>
              <Text style={styles.avatarSymbol}>V</Text>
            </View>
            <View style={[styles.bubble, styles.stylistBubble]}>
              <Text style={{ color: Colors.textMuted, fontStyle: 'italic', fontSize: 12 }}>
                Valoir Stylist is composing suggestions...
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input Bar */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Ask your fashion AI... e.g. What to wear to a gala?"
          placeholderTextColor={Colors.textDim}
          onSubmitEditing={() => handleSend()}
        />
        <TouchableOpacity
          style={styles.sendBtn}
          activeOpacity={0.8}
          onPress={() => handleSend()}
        >
          <Text style={styles.sendIcon}>↑</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contextBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: Colors.goldGlow,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  contextText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 0.5,
  },
  chatScroll: {
    padding: 20,
    gap: 16,
    paddingBottom: 20,
  },
  messageRow: {
    flexDirection: 'row',
    gap: 10,
    maxWidth: '88%',
  },
  userRow: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  stylistRow: {
    alignSelf: 'flex-start',
  },
  stylistAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  avatarSymbol: {
    fontFamily: 'serif',
    fontSize: 14,
    color: Colors.gold,
    fontWeight: 'bold',
  },
  bubble: {
    borderRadius: 16,
    padding: 16,
  },
  userBubble: {
    backgroundColor: Colors.goldGlow,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    borderBottomRightRadius: 4,
  },
  stylistBubble: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 13,
    lineHeight: 20,
  },
  userText: {
    color: Colors.textPrimary,
  },
  stylistText: {
    color: Colors.textPrimary,
  },
  recCard: {
    marginTop: 12,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  recImg: {
    width: '100%',
    height: 180,
  },
  recInfo: {
    padding: 12,
  },
  recTag: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
    marginBottom: 4,
  },
  recTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  recDesc: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  actionChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  chipText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 0.8,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    alignItems: 'center',
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: Colors.textPrimary,
    fontSize: 13,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendIcon: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
});
