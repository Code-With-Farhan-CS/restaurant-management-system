CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE reservations
ADD CONSTRAINT prevent_overlapping_reservations
EXCLUDE USING gist (
    table_id WITH =,
    tsrange(
        reservation_date + start_time,
        reservation_date + end_time,
        '[)'
    ) WITH &&
)
WHERE (status IN ('pending', 'confirmed'));