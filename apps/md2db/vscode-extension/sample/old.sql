CREATE TABLE users (id bigint PRIMARY KEY, email text NOT NULL);
COMMENT ON TABLE users IS 'Everyone who has an account.';
CREATE TABLE orders (id bigint PRIMARY KEY, user_id bigint NOT NULL REFERENCES users (id));
