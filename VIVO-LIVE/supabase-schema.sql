-- =====================================================
-- Vivo Live Streaming App - Supabase Database Schema
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLES
-- =====================================================

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id BIGSERIAL UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  bio TEXT DEFAULT '',
  avatar TEXT DEFAULT '',
  cover_image TEXT DEFAULT '',
  diamonds INTEGER DEFAULT 0 NOT NULL,
  coins INTEGER DEFAULT 1000 NOT NULL,
  followers_count INTEGER DEFAULT 0 NOT NULL,
  following_count INTEGER DEFAULT 0 NOT NULL,
  total_views INTEGER DEFAULT 0 NOT NULL,
  is_live BOOLEAN DEFAULT false NOT NULL,
  is_verified BOOLEAN DEFAULT false NOT NULL,
  agency_name TEXT,
  level INTEGER DEFAULT 1 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  CONSTRAINT username_length CHECK (char_length(username) >= 3),
  CONSTRAINT display_name_length CHECK (char_length(display_name) >= 2)
);

-- Streams table
CREATE TABLE IF NOT EXISTS streams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  thumbnail TEXT DEFAULT '',
  viewer_count INTEGER DEFAULT 0 NOT NULL,
  total_views INTEGER DEFAULT 0 NOT NULL,
  total_gifts_value INTEGER DEFAULT 0 NOT NULL,
  is_live BOOLEAN DEFAULT true NOT NULL,
  is_battle BOOLEAN DEFAULT false NOT NULL,
  battle_opponent_id UUID REFERENCES users(id),
  battle_score_1 INTEGER DEFAULT 0,
  battle_score_2 INTEGER DEFAULT 0,
  tags TEXT[] DEFAULT '{}',
  category TEXT,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  ended_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  CONSTRAINT title_length CHECK (char_length(title) >= 3),
  CONSTRAINT positive_viewers CHECK (viewer_count >= 0)
);

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  stream_id UUID NOT NULL REFERENCES streams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  message TEXT NOT NULL,
  is_gift BOOLEAN DEFAULT false NOT NULL,
  gift_name TEXT,
  gift_value INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Gifts table
CREATE TABLE IF NOT EXISTS gifts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  emoji TEXT NOT NULL,
  coin_price INTEGER NOT NULL,
  rarity TEXT DEFAULT 'common' NOT NULL,
  animation_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  CONSTRAINT positive_price CHECK (coin_price > 0),
  CONSTRAINT valid_rarity CHECK (rarity IN ('common', 'rare', 'epic', 'legendary'))
);

-- Followers table
CREATE TABLE IF NOT EXISTS followers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(follower_id, following_id),
  CONSTRAINT no_self_follow CHECK (follower_id != following_id)
);

-- User transactions table (for coins/diamonds)
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  amount INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  CONSTRAINT valid_transaction_type CHECK (type IN ('gift_sent', 'gift_received', 'purchase', 'reward', 'withdrawal'))
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB DEFAULT '{}',
  is_read BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  CONSTRAINT valid_notification_type CHECK (type IN ('follow', 'gift', 'stream_start', 'battle_invite', 'system'))
);

-- Stream views table (for analytics)
CREATE TABLE IF NOT EXISTS stream_views (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  stream_id UUID NOT NULL REFERENCES streams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  duration_seconds INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- =====================================================
-- INDEXES for better performance
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_is_live ON users(is_live);

CREATE INDEX IF NOT EXISTS idx_streams_user_id ON streams(user_id);
CREATE INDEX IF NOT EXISTS idx_streams_is_live ON streams(is_live);
CREATE INDEX IF NOT EXISTS idx_streams_created_at ON streams(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_streams_category ON streams(category);

CREATE INDEX IF NOT EXISTS idx_chat_messages_stream_id ON chat_messages(stream_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_followers_follower_id ON followers(follower_id);
CREATE INDEX IF NOT EXISTS idx_followers_following_id ON followers(following_id);

CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

CREATE INDEX IF NOT EXISTS idx_stream_views_stream_id ON stream_views(stream_id);
CREATE INDEX IF NOT EXISTS idx_stream_views_user_id ON stream_views(user_id);

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for users table
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to increment follower counts
CREATE OR REPLACE FUNCTION increment_follower_counts()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE users SET followers_count = followers_count + 1 WHERE id = NEW.following_id;
  UPDATE users SET following_count = following_count + 1 WHERE id = NEW.follower_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to decrement follower counts
CREATE OR REPLACE FUNCTION decrement_follower_counts()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE users SET followers_count = GREATEST(0, followers_count - 1) WHERE id = OLD.following_id;
  UPDATE users SET following_count = GREATEST(0, following_count - 1) WHERE id = OLD.follower_id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Triggers for followers table
CREATE TRIGGER increment_follower_counts_trigger
  AFTER INSERT ON followers
  FOR EACH ROW
  EXECUTE FUNCTION increment_follower_counts();

CREATE TRIGGER decrement_follower_counts_trigger
  AFTER DELETE ON followers
  FOR EACH ROW
  EXECUTE FUNCTION decrement_follower_counts();

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE followers ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE stream_views ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users are viewable by everyone"
  ON users FOR SELECT
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Streams policies
CREATE POLICY "Streams are viewable by everyone"
  ON streams FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own streams"
  ON streams FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own streams"
  ON streams FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own streams"
  ON streams FOR DELETE
  USING (auth.uid() = user_id);

-- Chat messages policies
CREATE POLICY "Chat messages are viewable by everyone"
  ON chat_messages FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can send chat messages"
  ON chat_messages FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own chat messages"
  ON chat_messages FOR DELETE
  USING (auth.uid() = user_id);

-- Gifts policies
CREATE POLICY "Gifts are viewable by everyone"
  ON gifts FOR SELECT
  USING (true);

-- Followers policies
CREATE POLICY "Followers are viewable by everyone"
  ON followers FOR SELECT
  USING (true);

CREATE POLICY "Users can follow others"
  ON followers FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow others"
  ON followers FOR DELETE
  USING (auth.uid() = follower_id);

-- Transactions policies
CREATE POLICY "Users can view their own transactions"
  ON transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert transactions"
  ON transactions FOR INSERT
  WITH CHECK (true);

-- Notifications policies
CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
  ON notifications FOR INSERT
  WITH CHECK (true);

-- Stream views policies
CREATE POLICY "Everyone can view stream views"
  ON stream_views FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can record views"
  ON stream_views FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- =====================================================
-- SEED DATA
-- =====================================================

-- Insert default gifts
INSERT INTO gifts (name, name_ar, emoji, coin_price, rarity) VALUES
  ('Gift', 'هدية', '🎁', 10, 'common'),
  ('Rose', 'وردة', '🌹', 50, 'common'),
  ('Heart', 'قلب', '💖', 100, 'common'),
  ('Car', 'سيارة', '🚗', 500, 'rare'),
  ('Rocket', 'صاروخ', '🚀', 1000, 'rare'),
  ('Crown', 'تاج', '👑', 2000, 'epic'),
  ('Diamond', 'ماسة', '💎', 5000, 'epic'),
  ('Castle', 'قلعة', '🏰', 10000, 'legendary')
ON CONFLICT DO NOTHING;

-- =====================================================
-- VIEWS for complex queries
-- =====================================================

-- View for streams with user details
CREATE OR REPLACE VIEW streams_with_users AS
SELECT 
  s.*,
  json_build_object(
    'id', u.id,
    'username', u.username,
    'display_name', u.display_name,
    'avatar', u.avatar,
    'is_verified', u.is_verified,
    'level', u.level
  ) as user,
  CASE 
    WHEN s.battle_opponent_id IS NOT NULL THEN
      json_build_object(
        'id', b.id,
        'username', b.username,
        'display_name', b.display_name,
        'avatar', b.avatar,
        'is_verified', b.is_verified
      )
    ELSE NULL
  END as battle_opponent
FROM streams s
JOIN users u ON s.user_id = u.id
LEFT JOIN users b ON s.battle_opponent_id = b.id;

-- View for user stats
CREATE OR REPLACE VIEW user_stats AS
SELECT 
  u.id,
  u.username,
  u.followers_count,
  u.following_count,
  u.total_views,
  u.diamonds,
  u.coins,
  COUNT(DISTINCT s.id) as total_streams,
  COALESCE(SUM(s.total_gifts_value), 0) as total_gifts_received
FROM users u
LEFT JOIN streams s ON u.id = s.user_id
GROUP BY u.id;
