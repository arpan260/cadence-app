import { isUpcomingDate } from "../data/subscriptions.js";
import { isSupabaseConfigured, supabase } from "./supabase.js";

function requireClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured. Set your project URL and publishable key in .env.");
  }
  return supabase;
}

function toSubscription(row) {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    category: row.category,
    amount: Number(row.amount),
    billingCycle: row.billing_cycle,
    nextCharge: row.next_charge,
    status: row.status,
    reminderEnabled: Boolean(row.remind_before),
    isUpcoming: isUpcomingDate(row.next_charge, 14),
  };
}

function toInsertRow(userId, subscription) {
  return {
    user_id: userId,
    name: subscription.name,
    category: subscription.category,
    amount: Number(subscription.amount),
    billing_cycle: subscription.billingCycle,
    next_charge: subscription.nextCharge,
    status: subscription.status,
    remind_before: Boolean(subscription.reminderEnabled),
  };
}

function toUpdateRow(updates) {
  const row = {};
  if (Object.hasOwn(updates, "name")) row.name = updates.name;
  if (Object.hasOwn(updates, "category")) row.category = updates.category;
  if (Object.hasOwn(updates, "amount")) row.amount = Number(updates.amount);
  if (Object.hasOwn(updates, "billingCycle")) row.billing_cycle = updates.billingCycle;
  if (Object.hasOwn(updates, "nextCharge")) row.next_charge = updates.nextCharge;
  if (Object.hasOwn(updates, "status")) row.status = updates.status;
  if (Object.hasOwn(updates, "reminderEnabled")) row.remind_before = Boolean(updates.reminderEnabled);
  return row;
}

export async function fetchSubscriptions(userId) {
  const client = requireClient();
  const { data, error } = await client
    .from("subscriptions")
    .select("id,user_id,name,category,amount,billing_cycle,next_charge,status,remind_before")
    .eq("user_id", userId)
    .order("next_charge", { ascending: true });

  if (error) throw error;
  return data.map(toSubscription);
}

export async function createSubscription(userId, subscription) {
  const client = requireClient();
  const { data, error } = await client
    .from("subscriptions")
    .insert(toInsertRow(userId, subscription))
    .select("id,user_id,name,category,amount,billing_cycle,next_charge,status,remind_before")
    .single();

  if (error) throw error;
  return toSubscription(data);
}

export async function createSampleSubscriptions(userId, samples) {
  const client = requireClient();
  const { data, error } = await client
    .from("subscriptions")
    .insert(samples.map((subscription) => toInsertRow(userId, subscription)))
    .select("id,user_id,name,category,amount,billing_cycle,next_charge,status,remind_before");

  if (error) throw error;
  return data.map(toSubscription);
}

export async function updateSubscription(userId, id, updates) {
  const client = requireClient();
  const { data, error } = await client
    .from("subscriptions")
    .update(toUpdateRow(updates))
    .eq("id", id)
    .eq("user_id", userId)
    .select("id,user_id,name,category,amount,billing_cycle,next_charge,status,remind_before")
    .single();

  if (error) throw error;
  return toSubscription(data);
}

export async function deleteSubscription(userId, id) {
  const client = requireClient();
  const { error } = await client
    .from("subscriptions")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) throw error;
}
