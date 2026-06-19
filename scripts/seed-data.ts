export const levels=[
 [0,0,"Beginner"],[1,100,"Rookie"],[2,250,"Learner"],[3,500,"Builder"],[4,900,"Problem Solver"],[5,1400,"Developer"],[6,2100,"Advanced"],[7,3000,"Engineer"],[8,4200,"Expert"],[9,5600,"Master"],[10,7500,"Elite"]
] as const;
export const projects=[
 ["Shell Basics","shell-basics","EASY",0,100,1,"Navigate Unix confidently and automate common shell workflows.",["Shell","Unix","Bash"]],
 ["First Functions","first-functions","EASY",1,150,2,"Build a compact C utility library from first principles.",["C","Functions","Makefile"]],
 ["Memory Management","memory-management","MEDIUM",2,250,3,"Own allocation, pointers, and safe memory lifecycle design.",["C","Pointers","Memory"]],
 ["Mini Printf","mini-printf","MEDIUM",3,350,4,"Recreate formatted output with variadic functions.",["C","Variadic","Parsing"]],
 ["Get Next Line","get-next-line","MEDIUM",4,450,5,"Build a buffered line reader with robust descriptor handling.",["C","I/O","Buffers"]],
 ["Simple Algorithms","simple-algorithms","MEDIUM",5,600,6,"Solve complexity-aware sorting and search challenges.",["Algorithms","Complexity","C"]],
 ["Data Structures","data-structures","HARD",6,750,7,"Implement resilient lists, trees, maps, and traversal routines.",["Trees","Graphs","Data Structures"]],
 ["Mini Shell","mini-shell","HARD",7,1000,8,"Build a Unix shell with parsing, processes, pipes, and signals.",["Processes","Signals","Parsing"]],
 ["Web API Basics","web-api-basics","HARD",8,1200,9,"Design and secure a production-grade REST API.",["TypeScript","HTTP","Security"]],
 ["Final Portfolio Project","final-portfolio-project","EXTREME",9,1500,10,"Ship a complete, documented product that proves your engineering range.",["Architecture","Product","Deployment"]]
] as const;
