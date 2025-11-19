import { supabase } from './supabase';
import type {
  User,
  InsertUser,
  Stream,
  InsertStream,
  ChatMessage,
  InsertChatMessage,
  Gift,
  StreamWithUser,
  ChatMessageWithUser,
} from '@shared/schema';

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  getStream(id: string): Promise<StreamWithUser | undefined>;
  getStreams(filter?: { isLive?: boolean }): Promise<StreamWithUser[]>;
  createStream(stream: InsertStream): Promise<Stream>;
  updateStream(id: string, updates: Partial<Stream>): Promise<Stream | undefined>;
  
  getStreamMessages(streamId: string): Promise<ChatMessageWithUser[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  getGifts(): Promise<Gift[]>;
}

export class SupabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching user:', error);
      return undefined;
    }

    return data as User;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();

    if (error) {
      console.error('Error fetching user by username:', error);
      return undefined;
    }

    return data as User;
  }

  async createUser(user: InsertUser): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .insert(user)
      .select()
      .single();

    if (error) {
      throw new Error(`Error creating user: ${error.message}`);
    }

    return data as User;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating user:', error);
      return undefined;
    }

    return data as User;
  }

  async getStream(id: string): Promise<StreamWithUser | undefined> {
    const { data, error } = await supabase
      .from('streams')
      .select(`
        *,
        user:users!streams_user_id_fkey (
          id,
          username,
          display_name,
          avatar,
          is_verified,
          level
        ),
        battle_opponent:users!streams_battle_opponent_id_fkey (
          id,
          username,
          display_name,
          avatar,
          is_verified
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching stream:', error);
      return undefined;
    }

    return data as any as StreamWithUser;
  }

  async getStreams(filter?: { isLive?: boolean }): Promise<StreamWithUser[]> {
    let query = supabase
      .from('streams')
      .select(`
        *,
        user:users!streams_user_id_fkey (
          id,
          username,
          display_name,
          avatar,
          is_verified,
          level
        ),
        battle_opponent:users!streams_battle_opponent_id_fkey (
          id,
          username,
          display_name,
          avatar,
          is_verified
        )
      `)
      .order('viewer_count', { ascending: false });

    if (filter?.isLive !== undefined) {
      query = query.eq('is_live', filter.isLive);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching streams:', error);
      return [];
    }

    return data as any as StreamWithUser[];
  }

  async createStream(stream: InsertStream): Promise<Stream> {
    const { data, error } = await supabase
      .from('streams')
      .insert(stream)
      .select()
      .single();

    if (error) {
      throw new Error(`Error creating stream: ${error.message}`);
    }

    return data as Stream;
  }

  async updateStream(id: string, updates: Partial<Stream>): Promise<Stream | undefined> {
    const { data, error } = await supabase
      .from('streams')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating stream:', error);
      return undefined;
    }

    return data as Stream;
  }

  async getStreamMessages(streamId: string): Promise<ChatMessageWithUser[]> {
    const { data, error } = await supabase
      .from('chat_messages')
      .select(`
        *,
        user:users!chat_messages_user_id_fkey (
          avatar
        )
      `)
      .eq('stream_id', streamId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
      return [];
    }

    return data.map((msg: any) => ({
      ...msg,
      userAvatar: msg.user?.avatar
    })) as ChatMessageWithUser[];
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert(message)
      .select()
      .single();

    if (error) {
      throw new Error(`Error creating message: ${error.message}`);
    }

    return data as ChatMessage;
  }

  async getGifts(): Promise<Gift[]> {
    const { data, error } = await supabase
      .from('gifts')
      .select('*')
      .order('coin_price', { ascending: true });

    if (error) {
      console.error('Error fetching gifts:', error);
      return [];
    }

    return data as Gift[];
  }
}

export const storage = new SupabaseStorage();
