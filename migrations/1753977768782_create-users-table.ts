import { MigrationBuilder } from 'node-pg-migrate';

export async function up(pgm: MigrationBuilder): Promise<void> {
    pgm.createTable('users', {
        id: {
            type: 'uuid',
            primaryKey: true,
            default: pgm.func('gen_random_uuid()')
        },
        username: {
            type: 'varchar(50)',
            unique: true,
            notNull: true,
        },
        email: {
            type: 'varchar(255)',
            unique: true,
            notNull: true,
        },
        password_hash: {
            type: 'varchar(255)',
            notNull: true,
        },
        created_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('current_timestamp'),
        },
        updated_at: {
            type: 'timestamp',
            notNull: true,
            default: pgm.func('current_timestamp'),
        },
    });

    pgm.createFunction("update_updated_at_column", [], {
        replace: true,
        returns: "trigger",
        language: "plpgsql",
    }, `
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END
`);

    pgm.createTrigger("users", "update_users_updated_at", {
        when: "BEFORE",
        operation: "UPDATE",
        level: "ROW",
        function: "update_updated_at_column",
    })
}

export async function down(pgm: MigrationBuilder): Promise<void> {
    pgm.dropTable('users');
}