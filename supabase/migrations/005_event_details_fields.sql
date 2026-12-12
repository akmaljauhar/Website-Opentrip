-- Migration 005: extra event details for the revamped admin and public pages
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query → Run).
-- Safe to run more than once. The site works before and after it: the new
-- fields only appear in admin once these columns exist.

-- Short artist name for cards, e.g. "BIGBANG"
alter table events add column if not exists artist_name text not null default '';

-- Registration closes after this date (Jakarta time). Null = open until the event.
alter table events add column if not exists registration_deadline date;

-- Whole trip is full: register button becomes "Penuh"
alter table events add column if not exists is_full boolean not null default false;

-- What the price includes, one item per entry, e.g. {"Mobil pribadi","Snack"}
alter table events add column if not exists includes text[] not null default '{}';

-- Important notes / terms, e.g. whether the concert ticket is included
alter table events add column if not exists notes text not null default '';

-- Departure time per pickup point, free text such as "14.00 WIB"
alter table event_routes add column if not exists departure_time text not null default '';

-- A single pickup point is full
alter table event_routes add column if not exists is_full boolean not null default false;

-- Keep pickup points in the order the admin arranged them
alter table event_routes add column if not exists sort_order integer not null default 0;
