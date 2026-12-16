package com.clouddynamics.iot;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

/**
 * Constitution Gate: Enforces Hexagonal DDD Dependency Inversion across all modules.
 */
class HexagonalArchitectureTest {
    private static JavaClasses classes;

    @BeforeAll
    static void importClasses() {
        classes = new ClassFileImporter()
                .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
                .importPackages("com.clouddynamics.iot");
    }

    @Test
    void domainLayerMustNotDependOnFrameworksOrOuterLayers() {
        noClasses()
                .that().resideInAPackage("..domain..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        "org.springframework..",
                        "jakarta..",
                        "io.jsonwebtoken..",
                        "com.fasterxml.jackson..",
                        "..application..",
                        "..infrastructure..",
                        "..interfaces.."
                )
                .check(classes);
    }

    @Test
    void applicationLayerMustNotDependOnInfrastructureOrInterfaces() {
        noClasses()
                .that().resideInAPackage("..application..")
                .should().dependOnClassesThat().resideInAnyPackage(
                        "..infrastructure..",
                        "..interfaces.."
                )
                .check(classes);
    }

    @Test
    void interfacesLayerMustNotDependDirectlyOnInfrastructure() {
        noClasses()
                .that().resideInAPackage("..interfaces..")
                .should().dependOnClassesThat().resideInAPackage("..infrastructure..")
                .check(classes);
    }
}
