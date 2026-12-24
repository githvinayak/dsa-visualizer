
#!/bin/bash
set -e

echo "======================================"
echo "Initializing DSA Code MongoDB"
echo "======================================"

echo "Creating application database user..."

mongosh \
  --host localhost \
  --port 27017 \
  --username "$MONGO_INITDB_ROOT_USERNAME" \
  --password "$MONGO_INITDB_ROOT_PASSWORD" \
  --authenticationDatabase admin \
  "$MONGO_INITDB_DATABASE" <<EOF

db.createUser({
  user: "$MONGO_APP_USERNAME",
  pwd: "$MONGO_APP_PASSWORD",
  roles: [
    {
      role: "readWrite",
      db: "dsa_code"
    }
  ]
});

print("Application user created successfully");

EOF

echo "MongoDB initialization completed."
