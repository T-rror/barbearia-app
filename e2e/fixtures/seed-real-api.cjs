const {PrismaClient}=require("@prisma/client");
const bcrypt=require("bcrypt");
async function main(){
 const u=new URL(process.env.DATABASE_URL||"");
 if(!["localhost","127.0.0.1"].includes(u.hostname)||u.pathname!=="/barbearia_dev"||process.env.JWT_SECRET!=="ci-fixture-not-for-production")throw Error("Refusing to seed non-test database");
 const p=new PrismaClient();
 try{await p.user.upsert({where:{email:"admin-fixture@example.test"},update:{role:"ADMIN"},create:{name:"Admin fixture",email:"admin-fixture@example.test",password:await bcrypt.hash("fixture-password-123",10),phone:"21999999999",role:"ADMIN"}});}
 finally{await p.$disconnect();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
