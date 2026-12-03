import { MigrationInterface, QueryRunner } from "typeorm";

export class RemovingUniqueName1796324957010 implements MigrationInterface {
    name = 'RemovingUniqueName1796324957010'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_5e070af246f45e6943b19159d9"`);
        await queryRunner.query(`CREATE INDEX "IDX_5e070af246f45e6943b19159d9" ON "classrooms"  ("academicYearId", "gradeLevel", "term", "track", "name") WHERE "deletedAt" IS NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_5e070af246f45e6943b19159d9"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_5e070af246f45e6943b19159d9" ON "classrooms" USING btree ("academicYearId", "gradeLevel", "name", "term", "track") WHERE ("deletedAt" IS NULL)`);
    }

}
