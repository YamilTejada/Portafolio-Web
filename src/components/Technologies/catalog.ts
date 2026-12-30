interface Technology {
    id: string;
    name: string;
    description: string;
}

export const lanes: { label: string; items: Technology[] }[] = [
    {
        label: "Desarrollo",
        items: [
            { id: "cplusplus", name: "C++", description: "C++ se utiliza para desarrollar software de alto rendimiento." },
            { id: "csharp", name: "C#", description: "C# permite crear aplicaciones con la plataforma .NET." },
            { id: "python", name: "Python", description: "Python se usa para automatizar tareas, analizar datos y crear aplicaciones." },
            { id: "java", name: "Java", description: "Java permite desarrollar aplicaciones que se ejecutan en la máquina virtual de Java." },
            { id: "javascript", name: "JavaScript", description: "JavaScript añade comportamiento dinámico a las páginas web y se ejecuta también en servidores." },
            { id: "typescript", name: "TypeScript", description: "TypeScript incorpora tipos estáticos a JavaScript." },
            { id: "html5", name: "HTML5", description: "HTML5 define la estructura y el significado del contenido web." },
            { id: "css3", name: "CSS3", description: "CSS3 permite dar estilo a páginas web y adaptar su diseño a distintas pantallas." },
            { id: "angular", name: "Angular", description: "Angular ofrece componentes y herramientas para crear aplicaciones web." },
            { id: "vue", name: "Vue", description: "Vue permite construir interfaces web con componentes reactivos." },
            { id: "react", name: "React", description: "React permite construir interfaces de usuario con componentes." },
            { id: "tailwind-css", name: "Tailwind CSS", description: "Tailwind CSS permite diseñar interfaces con clases de utilidad." },
            { id: "dotnet", name: ".NET", description: "La plataforma .NET permite crear aplicaciones y servicios multiplataforma." },
            { id: "fastapi", name: "FastAPI", description: "FastAPI permite crear APIs con Python." },
            { id: "spring-boot", name: "Spring Boot", description: "Spring Boot simplifica la creación y configuración de aplicaciones y servicios Java." },
            { id: "nodejs", name: "Node.js", description: "Node.js permite ejecutar JavaScript fuera del navegador." },
            { id: "express", name: "Express", description: "Express facilita la creación de servidores web y APIs en Node.js." },
            { id: "flutter", name: "Flutter", description: "Flutter permite desarrollar aplicaciones móviles con Dart." },
            { id: "dart", name: "Dart", description: "Dart es el lenguaje con el que se desarrollan aplicaciones en Flutter." },
        ],
    },
    {
        label: "Datos, herramientas y nube",
        items: [
            { id: "postgresql", name: "PostgreSQL", description: "PostgreSQL almacena y consulta datos relacionales mediante SQL." },
            { id: "mysql", name: "MySQL", description: "MySQL gestiona bases de datos relacionales mediante SQL." },
            { id: "mongodb", name: "MongoDB", description: "MongoDB almacena datos en documentos de estructura flexible." },
            { id: "sql-server", name: "Microsoft SQL Server", description: "Microsoft SQL Server permite administrar bases de datos relacionales y consultar datos con T-SQL." },
            { id: "git", name: "Git", description: "Git registra cambios y permite trabajar con versiones de un proyecto." },
            { id: "github", name: "GitHub", description: "GitHub aloja repositorios Git y facilita la colaboración y la revisión de código." },
            { id: "docker", name: "Docker", description: "Docker empaqueta aplicaciones y sus dependencias en contenedores." },
            { id: "figma", name: "Figma", description: "Figma permite diseñar interfaces y crear prototipos colaborativos." },
            { id: "vscode", name: "Visual Studio Code", description: "Visual Studio Code es un editor de código extensible con herramientas de depuración." },
            { id: "intellij-idea", name: "IntelliJ IDEA", description: "IntelliJ IDEA es un entorno de desarrollo para Java, Kotlin y otros lenguajes." },
            { id: "azure", name: "Microsoft Azure", description: "Microsoft Azure ofrece servicios de nube para desplegar aplicaciones y gestionar recursos." },
            { id: "aws", name: "AWS", description: "Amazon Web Services ofrece servicios de nube para desplegar aplicaciones y administrar recursos." },
            { id: "cloudflare", name: "Cloudflare", description: "Cloudflare ofrece distribución de contenido, protección web y opciones de despliegue." },
            { id: "supabase", name: "Supabase", description: "Supabase ofrece PostgreSQL, autenticación y almacenamiento para aplicaciones." },
            { id: "firebase", name: "Firebase", description: "Firebase ofrece servicios de autenticación, alojamiento y datos para aplicaciones." },
            { id: "render", name: "Render", description: "Render permite desplegar sitios, servicios web y bases de datos." },
            { id: "agentes-de-ia", name: "Agentes de IA", description: "Los agentes de IA pueden usar herramientas para ejecutar pasos de un flujo de trabajo." },
        ],
    },
];
